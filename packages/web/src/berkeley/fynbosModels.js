import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Sculptural studies in World metres. See fynbosArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const white='#ecebe1',silver='#afc1cb',shine='#e0eeee',steel='#8493a1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function fynbos({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const sides=[-1,1],iron='#45515a';
  const rust='#90442a',corten='#653626',lightRust='#b66135';
  const lime='#cdc0a1',cream='#e1d4ba',grey='#92908b';
  const black='#20262a',graphite='#35383b',edge='#4d5354';
  let seed=197568;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
  const add=(a,b)=>a.map((x,i)=>x+b[i]);
  function plate(points,d,col,rim,back=col){
    const q=points.map(p=>add(p,d));
    face(points,col);face(q.slice().reverse(),back);
    for(let i=0;i<q.length;i++){
      const j=(i+1)%q.length;
      face([points[i],points[j],q[j],q[i]],rim);
    }
  }
  function bar(p,q,w,d,col,twist=0){
    const a=vec(p),b=vec(q),delta=b.clone().sub(a),length=delta.length();
    if(length<.0001)return;
    const center=a.lerp(b,.5),turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    shape(new T.BoxGeometry(w,length,d).rotateY(twist).applyQuaternion(turn).translate(center.x,center.y,center.z),col);
  }

  const darkBronze='#433228',bronze='#73513a',gold='#d9a452',amber='#ac7744',patina='#385348',verdigris='#5b786b';
  const alabaster='#e0dfd1',shade='#aea99e',slate='#6b7270',water='#518898',foam='#b1dce0';
  const around=(n,fn)=>{for(let j=0;j<n;j++)fn(tau*j/n,j)};
  const addY=(p,h)=>[p[0],p[1]+h,p[2]];
  // Stacked cross sections for masonry and drapery. A level is
  // [height,xRadius,zRadius,xOffset,zOffset]. Stagger folds with height.
  function profiles(rows,ink,n=24,pleats=0){
    const at=(row,a)=>{
      const [h,w,d,x=0,z=0]=row,f=1+pleats*cos(13*a+.48*h);
      return [x+w*f*sin(a),h,z+d*f*cos(a)];
    };
    grid(n,rows.length-1,(u,v)=>at(rows[Math.round(v*(rows.length-1))],tau*u),ink);
    face(path(n,u=>at(rows.at(-1),u*tau)),ink);
    face(path(n,u=>at(rows[0],-u*tau)),ink);
  }
  function lathe(rows,ink,n=48){
    grid(n,rows.length-1,(u,v)=>{
      const [y,r]=rows[Math.round(v*(rows.length-1))];
      return radial(tau*u,r,y);
    },ink);
  }
  function pedestal(levels){
    for(const [y,w,d,h,col] of levels)block(0,y+h/2,0,w,h,d,col);
  }
  // Indicate lettering as rows of shallow chisel marks. No transcribed
  // inscriptions, guessed names, text textures or imported photographs.
  function marks(x,y,z,w,h,n,col){
    for(let j=0;j<n;j++){
      const length=w*(.57+random()*.42);
      block(x-w/2+length/2,y+h*(.5-(j+.5)/n),z,length,.37*h/n,.008,col);
    }
  }
  function slab(a,b,w,d,h,ink=shade){
    const g=Math.min(-.12,grade(a,b)-.12);
    block(a,(h+g)/2,b,w,h-g,d,ink);
    contact(a,b,w,d,h);
  }
  function limb(a,b,c,r,tint,hand=.43){
    beam(a,b,r,tint,r*.73);
    oval(...b,r*.81,r*.808,r*.81,tint,0,0,10);
    beam(b,mix(b,c,.32),r*.735,tint,r*.809);
    beam(mix(b,c,.316),c,r*.805,tint,r*hand);
    oval(...c,r*hand*1.23,r*hand*1.35,r*hand*1.21,tint,0,0,9);
  }
  function facet([x,y,z],w,h,d,ink){
    const loop=[[x-w,y,z],[x,y,z+d],[x+w,y,z],[x,y,z-d]];
    for(let i=0;i<4;i++){
      const a=loop[i],b=loop[(i+1)%4];
      face([a,b,[x,y+h,z]],ink);face([b,a,[x,y-h,z]],ink);
    }
  }
  // Extrude a concave profile without filling in the intervening air.
  function relief(points,z,depth,tint,bevel=0){
    const outline=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)));
    const g=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:!!bevel,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel});
    shape(g.translate(0,0,z),tint);
  }
  // Low-facet face with an actual brow, cheeks, nose and chin.
  function head(x,y,z,s,ink,shadow=darkBronze,stare=graphite,tilt=0){
    const p=(a,h,d)=>[x+s*a,y+s*(h*cos(tilt)-d*sin(tilt)),z+s*(d*cos(tilt)+h*sin(tilt))];
    oval(x,y,z,.409*s,.538*s,.446*s,ink,0,tilt,11);
    oval(...p(0,-.236,.167),.32*s,.298*s,.281*s,ink,0,tilt,9);
    beam(p(0,-.306,0),p(0,-.863,0),.201*s,ink,.267*s,9);
    for(const k of sides){
      oval(...p(k*.398,-.031,0),.062*s,.116*s,.076*s,ink,0,0,7);
      bar(p(k*.043,.053,.431),p(k*.276,.063,.341),.061*s,.054*s,shadow);
      bar(p(k*.071,-.017,.436),p(k*.224,-.017,.393),.031*s,.026*s,stare);
    }
    facet(p(0,-.064,.431),.082*s,.179*s,.119*s,ink);
    bar(p(-.102,-.287,.446),p(.102,-.287,.446),.029*s,.036*s,shadow);
  }
  const red='#af3125',warm='#d44e32',sky='#7197ae';
  // A low-facet cross-section for small figurative details.
  const chip=(p,q,r,tint,end=r)=>{
    const d=vec(q).sub(vec(p)).normalize(),e=new T.Vector3(0,0,1);
    if(Math.abs(d.z)>.92)e.set(1,0,0);
    const a=d.clone().cross(e).normalize(),b=a.clone().cross(d);
    const ring=(c,w)=>sides.flatMap(k=>[add(c,a.clone().multiplyScalar(k*w).toArray()),add(c,b.clone().multiplyScalar(k*w).toArray())]);
    const l=ring(p,r),m=ring(q,end);
    face(l,tint);face(m.slice().reverse(),tint);
    for(let j=0;j<4;j++){
      const u=(j+1)%4;
      face([l[j],l[u],m[u],m[j]],tint);
    }
  };
  switch(id){
    case 'fynbos-5022909725':{
      // The grassy opening is passable between the two earpieces.
      frame(0,0,-2.84);
      const enamel='#c4cacc',rim='#818c94',glint='#f6fcff';
      const ring=[[.137,2.231],[.703,2.388],[2.18,2.493],[3.443,2.434],[3.966,2.31],[3.954,1.884],[3.737,1.72],[3.484,.464],[3.223,.187],[2.729,.05],[1.658,.027],[1.033,.181],[.656,.514],[.253,1.625],[.103,1.748]];
      for(let k of sides){
        const node=(j,inset,z)=>{
          const [u,y]=ring[j%ring.length];
          return [k*(u+(2.087-u)*inset),y+(1.133-y)*inset,2.417+z-.073*u];
        };
        for(let j=0;j<ring.length;j++){
          const p=(i,a,z)=>node(j+i,a,z);
          face([p(0,0,.097),p(1,0,.097),p(1,.172,.097),p(0,.172,.097)],enamel);
          face([p(0,0,-.11),p(1,0,-.11),p(1,.172,-.11),p(0,.172,-.11)],rim);
          for(let a of [0,.172])face([p(0,a,-.11),p(0,a,.097),p(1,a,.097),p(1,a,-.11)],a?rim:glint);
          bar(p(0,.164,.105),p(1,.164,.105),.019,.018,glint);
        }
        for(let j=0;j<2;j++)beam([k*(3.483+j*.191),2.162,2.221],[k*(3.483+j*.191),2.162,2.256],.053,rim);
        const points=[[k*3.689,2.097,2.21],[k*3.594,2.146,.857],[k*3.23,2.224,-1.82],[k*3.009,1.969,-2.46],[k*2.806,.948,-3.089],[k*2.471,.198,-3.496]];
        for(let j=1;j<points.length;j++)bar(points[j-1],points[j],.152,j<3?.291:.213,enamel);
        contact(k*3.293,-.51,.264,5.73,2.39,.194*k);
        contact(k*1.989,2.26,3.794,.243,2.503,.073*k);
      }
      block(0,1.998,2.394,.637,.471,.231,enamel);
      // Fit the two lower rims and earpieces to the sloping lawn as a
      // single rigid object. Journal miniatures have a level floor.
      if(store){
        const contactPoints=[[-2,2.27],[2,2.27],[-2.47,-3.5],[2.47,-3.5]];
        const [l,r,a,b]=contactPoints.map(([u,v])=>grade(u,v));
        const roll=Math.atan2(r-l,4),pitch=Math.atan2((a+b-l-r)*.5,5.77);
        const rot=new T.Matrix4().makeRotationY(-2.84)
          .multiply(new T.Matrix4().makeRotationX(pitch))
          .multiply(new T.Matrix4().makeRotationZ(roll))
          .multiply(new T.Matrix4().makeRotationY(2.84));
        const dy=(l+r)*.5+2.27*Math.sin(pitch)-.055;
        const at=new T.Vector3();
        for(let j=0;j<vertices.length;j+=3){
          at.fromArray(vertices,j).applyMatrix4(rot);
          at.y+=dy;
          at.toArray(vertices,j);
        }
      }
      break;
    }
    case 'fynbos-5194779123':{
      frame(0,0,2.449);
      // Fourteen laminated timber strips. Compute a rectangular section
      // along each rib so the broad sawn ends stay flat at the shoes.
      const colors=['#ca8947','#b8763a','#d59958','#e2a86d'];
      for(let j=0;j<14;j++){
        const f=(j-6.5)/6.5,angle=1.068*f;
        const spine=u=>{
          const a=PI*u,p=sin(a),t=angle+.244*sin(2*a)*(j%2?1:-1);
          const x=(3.24+1.007*p)*cos(a),y=.291+(8.608-1.814*f*f)*p;
          return [x,y,(y-.279)*sin(t)*.527+f*1.067*cos(a)];
        };
        const stations=path(33,(_,n)=>{
          const u=n/32,p=vec(spine(u)),d=vec(spine(u+.001)).sub(vec(spine(u-.001))).normalize();
          const a=d.clone().cross(new T.Vector3(0,0,1)).normalize().multiplyScalar(.099);
          const b=d.clone().cross(a).normalize().multiplyScalar(.069);
          return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,k])=>p.clone().addScaledVector(a,i).addScaledVector(b,k).toArray());
        });
        for(let k=0;k<4;k++)grid(32,1,(u,v)=>stations[Math.round(32*u)][(k+v)%4],k%2?colors[(j+1)%4]:colors[j%4]);
        for(let k of sides){
          const z=k*f*1.067;
          block(k*3.24,.208,z,.248,.402,.147,iron);
          beam([k*3.24-.139,.301,z],[k*3.24+.139,.301,z],.026,silver);
        }
      }
      for(let k of sides)slab(k*3.24,0,.494,2.564,.122,slate);
      break;
    }
    case 'fynbos-6226939816':{
      frame(0,0,-1.405);
      slab(0,0,2.71,1.246,.071,'#adaca5');
      // Fold a faceted shell through the seat, armrests and back.
      const section=(j,k)=>{
        const u=(j-6)/6,a=Math.abs(u),rise=Math.pow(a,4);
        const [z,y]=[[-.519,.079],[.407,.087],[.472,.406+.263*rise],[.254,.458+.286*rise],[-.203,.41+.291*rise],[-.366,.941-.183*rise],[-.518,.992-.199*rise],[-.506,.346]][k%8];
        return [u*1.219+sin(j*2+k)*.045,y+.039*sin(j*13+k*7),z+.056*cos(k*7-j*11)];
      };
      const inks=['#364252','#243039','#17242d','#101923','#43505a','#202b38'];
      for(let j=0;j<12;j++)for(let k=0;k<8;k++){
        const p=section(j,k),q=section(j+1,k),r=section(j+1,k+1),s=section(j,k+1);
        face([p,q,r],inks[(j+k*3)%6]);face([p,r,s],inks[(3*j+k+1)%6]);
      }
      for(let j of [0,12])face(path(8,(_,k)=>section(j,k)),graphite);
      contact(0,.044,2.44,.813,.467);
      contact(0,-.418,2.44,.171,.975);
      break;
    }
    case 'fynbos-6231001610':{
      frame(0,0,PI);
      const yellow='#ffc00c',ochre='#cb8402';
      for(let k of sides){
        const a=1.866*k;
        block(a,1.402,0,.268,2.795,.211,yellow);
        block(a,1.407,0,.204,2.63,.224,'#ffca15');
        block(a,.039,0,.387,.092,.549,graphite);
        block(a,1.389,.116,.014,2.623,.012,ochre);
        contact(a,0,.299,.254,2.8);
      }
      block(0,.346,0,3.71,.442,.225,yellow);
      block(0,.568,0,3.518,.024,.284,ochre);
      block(0,2.641,0,3.731,.328,.229,yellow);
      block(0,2.486,0,3.477,.021,.274,ochre);
      contact(0,0,3.725,.271,.579);
      // Sparse stencil strokes on the top rail.
      const glyphs={T:'68 17',A:'072 35',B:'067543 3520',L:'602',E:'8602 34',M:'06482',O:'06820',U:'6028',N:'0628',I:'17'};
      const phrase='TABLE MOUNTAIN';
      for(let j=0;j<phrase.length;j++){
        const pos=i=>[(j-7)*.155+(i%3)*.045,2.579+Math.floor(i/3)*.062,.122];
        for(let s of (glyphs[phrase[j]]||'').split(' '))for(let k=1;k<s.length;k++)bar(pos(+s[k-1]),pos(+s[k]),.012,.012,graphite);
      }
      marks(0,.374,.121,1.617,.213,2,iron);
      break;
    }
    case 'fynbos-12623951442':{
      frame(0,0,-.807);
      slab(0,0,3.071,.351,2.421,'#8b3931');
      block(0,2.447,0,3.123,.057,.404,'#bb4538');
      const glaze=['#b43d2c','#983127','#d34f35','#b53120','#c74436'];
      // Alternating tesserae and a halftone figure. Reproduce the tonal
      // pattern rather than guessing the notices printed on the tiles.
      for(let j=0;j<46;j++)for(let k=0;k<36;k++){
        const a=(j-22.5)*.066,h=.048+k*.066;
        let ink=glaze[Math.floor(random()*5)];
        if(Math.abs(a)<.817&&h>.497&&h<2.262){
          const u=a/.629,v=(h-1.43)/.71;
          const face=u*u+v*v*1.047<1;
          let tone=face?.66:.886;
          if(face){
            if(v>.46+.157*cos(4*u)||Math.abs(u)>.826&&v>.02)tone=.19;
            if(Math.hypot((Math.abs(u)-.388)*.631,v-.093)<.107)tone=.191;
            if(Math.abs(u)<.137&&v<.107&&v>-.234)tone=.476;
            if(Math.abs(v+.466-.145*u*u)<.058&&Math.abs(u)<.395)tone=.274;
            tone+=u*.143;
          }else if(v<-.856+.134*(1.2-Math.abs(u)))tone=.383;
          ink=['#3c2d29','#634031','#80553c','#906f57','#b59873','#c6b094','#dfc9a6','#efdbb2'][Math.min(7,Math.max(0,Math.floor((tone+random()*.179-.064)*8)))];
        }
        const z=.179+random()*.004;
        face([[a-.031,h-.031,z],[a+.031,h-.031,z],[a+.031,h+.031,z],[a-.031,h+.031,z]],ink);
      }
      for(let j of [-1,0,1]){
        slab(j*.739,.489,.517,.512,.48,glaze[j+2]);
        for(let t=0;t<7;t++)marks(j*.739,.106+t*.046,.748,.398,.029,1,t%2?lime:shade);
      }
      break;
    }
    case 'fynbos-423904969':{
      frame(0,0,-2.274);
      const paint='#e54420',light='#f45327';
      slab(0,0,12.079,3.939,.248,'#a5a39d');
      block(0,.417,0,8.593,.378,2.749,'#858380');
      const pipes=[
        [[-5.898,1.551,.387],[-3.814,1.536,.387],[-2.095,1.774,.342],[-1.126,3.243,.34],[-.334,4.96,.063],[.592,5.368,-.119],[1.437,4.699,-.225],[1.943,2.875,-.326],[2.773,2.042,-.472],[4.819,2.003,-.506]],
        [[-4.874,3.315,-.932],[-2.379,3.411,-.932],[-1.059,2.693,-.932],[.025,1.344,-.927],[1.092,1.097,-.378],[1.849,1.74,.412],[1.266,2.784,.869],[-.268,3.537,.942],[-1.497,4.449,.888],[-1.761,5.973,.864]],
        [[-.064,6.349,1.218],[-.068,4.361,1.205],[.693,3.375,1.195],[2.445,3.217,1.169],[3.326,3.83,1.096],[3.671,5.441,1.03]],
        [[-3.589,.611,-.869],[-3.528,1.881,-.871],[-2.961,3.797,-.815],[-2.17,4.463,-.657],[-1.445,4.071,-.407],[-.851,2.133,-.011],[.843,1.825,.187],[3.546,1.751,.563],[5.864,1.831,.598]],
        [[-2.013,.608,1.203],[-1.924,1.823,1.27],[-1.245,2.414,1.185],[.669,2.491,.502],[1.785,3.776,-.651],[2.435,4.591,-1.049],[3.118,4.798,-1.084],[5.584,4.833,-1.083]],
        [[.998,.607,-1.084],[.979,2.925,-1.07],[.334,3.724,-1.197],[-.799,3.853,-1.214],[-1.059,5.612,-1.187]]
      ];
      for(let j=0;j<pipes.length;j++){
        const rail=pipes[j],r=[.273,.258,.216,.245,.224,.257][j],c=j%3?paint:light;
        tube(rail,r,c,false,13,rail.length*4);
        for(let end of [0,1]){
          const p=end?rail.at(-1):rail[0],q=end?rail.at(-2):rail[1];
          const inner=vec(q).sub(vec(p)).normalize().multiplyScalar(.038).add(vec(p)).toArray();
          beam(p,inner,r*.995,red,r,14);
          const hollow=mix(p,inner,.186);
          beam(hollow,inner,r*1.003,'#7f2e21',r,14);
          beam(mix(p,inner,-.032),p,r*.876,'#652619',r*.861,14);
        }
      }
      contact(0,0,8.613,2.743,.607);
      for(let a of [-3.536,-1.904,1.028])post(a,a===-1.904?1.242:-1.006,.273,2.344);
      break;
    }
    case 'fynbos-426165555':{
      frame(0,0,-.706);
      slab(0,0,2.618,2.618,.21,edge);
      profiles([[.209,1.294,1.294],[.518,1.261,1.261],[1.286,.803,.875],[1.416,.792,.789]],corten,7);
      block(0,.486,1.211,.643,.256,.066,bronze,0,0,-.399);
      marks(0,.478,1.244,.49,.104,4,lime);
      const rods=[[-.548,-.089,4.702],[-.244,.073,5.563],[.125,-.196,6.108],[.36,.284,4.571],[.494,-.16,3.527]];
      for(let [x,z,h] of rods){
        const k=Math.sign(x);
        plate([[x-.163,1.38,z],[x+.179,1.381,z],[x+.146+k*.279,h-.237,z],[x-.142+k*.278,h,z]],[0,0,.274],rust,corten);
        bar([x-.149,1.49,z+.271],[x-.151+k*.28,h,z+.273],.024,.034,lightRust);
      }
      for(let j=0;j<7;j++){
        const a=.943*j+.59,k=j%2===0?1:-1,h=1.929+j*.559;
        const P=(x,y,z)=>[x*cos(a)+z*sin(a),y+h,z*cos(a)-x*sin(a)];
        const plateEnds=[P(-.448,0,.051),P(.447,0,.055),P(.271,.067,1.066),P(-.29,.046,1.284)];
        plate(plateEnds,[0,-.111,0],lightRust,corten);
        const tint=j%3===1?patina:verdigris;
        chip(P(.067,.165,.786),P(.032,.666,.881),.097,tint,.16);
        facet(P(.033,.738,.918),.124,.144,.134,tint);
        chip(P(.054,.731,.958),P(.1,.693,1.216),.08,patina,.031);
        for(let l of sides){
          chip(P(.066,.264,.786),P(.17*l,.035,.76+l*.114),.065,tint,.04);
          chip(P(.044,.55,.862),P(l*.274,.722+.17*k*l,.948),.065,tint,.019);
          chip(P(.061*l,.8,.909),P(.11*l,.922,.903),.054,patina,.005);
        }
        tube([P(0,.275,.788),P(-.188,.288,.534),P(-.336,.532,.479),P(-.299,.629,.615)],.021,verdigris);
      }
      contact(0,0,1.693,1.703,5.773);
      break;
    }
    case 'fynbos-640525683':{
      frame(0,0,-.686);
      const stone='#22262b',top='#333d41',etch='#868982';
      const blockAt=(a,b,h,names)=>{
        const y0=names?.129:grade(a,b);
        block(a,y0+h*.5-.044,b,.798,h+.088,.797,stone);
        block(a,y0+h-.012,b,.799,.027,.799,top);
        contact(a,b,.806,.801,y0+h);
        if(names){
          for(let k of sides)for(let j=0;j<18;j++){
            for(let t of [-.181,.183])block(a+t,y0+.081+j*.035,b+k*.401,.198+random()*.121,.009,.003,etch);
            block(a+k*.4,y0+.083+j*.035,b,.003,.009,.419+random()*.265,etch);
          }
        }else{
          for(let j=0;j<3;j++)block(a,h+y0+.006,b+.089*(j-1),.24+random()*.316,.005,.027,etch);
          marks(a,y0+h*.56,b+.401,.566,.096,1,shade);
        }
      };
      slab(-8.031,.647,3.156,1.844,.129,grey);
      for(let k of sides)blockAt(-8.031+k*.65,.647,.792,true);
      const heights=[.484,.658,.303,.639,.796,.548,.301,.417,.736];
      for(let j=0;j<9;j++)blockAt(4.304+(j%3-1)*2.562,-1.039+(Math.floor(j/3)-1)*2.527,heights[j],false);
      break;
    }
    case 'fynbos-4210698391':{
      frame(0,0,-2.93);
      const metal='#586456',shadow='#324237',glint='#818571';
      slab(0,0,1.784,.836,1.018,'#8d887f');
      block(0,1.049,0,1.819,.072,.853,slate);
      block(0,.704,.424,.712,.267,.023,shadow);
      marks(0,.729,.442,.523,.161,5,shade);
      // Solid cast relief of the grip, trigger guard and cylinder.
      relief([[-.956,1.083],[-.984,1.148],[-.899,1.474],[-.946,1.631],[-.862,1.782],[-.646,1.858],[-.193,1.847],[-.144,1.569],[-.248,1.473],[-.539,1.488],[-.628,1.37],[-.614,1.158],[-.689,1.084]],-.093,.186,metal,.031);
      for(let k of sides){
        oval(-.806,1.32,.116*k,.121,.216,.027,shadow,-.066,0,12);
        beam([-.809,1.375,k*.138],[-.809,1.375,k*.15],.022,glint);
      }
      tube([[-.596,1.506,0],[-.47,1.238,0],[-.251,1.298,0],[-.244,1.538,0]],.032,metal);
      tube([[-.372,1.502,0],[-.397,1.431,0],[-.355,1.345,0]],.024,glint);
      beam([-.605,1.674,0],[-.203,1.674,0],.209,metal,.208,24);
      around(7,a=>beam([-.574,1.674+.185*sin(a),.186*cos(a)],[-.302,1.674+.185*sin(a),.186*cos(a)],.029,shadow,.031,8));
      tube([[-.853,1.72,0],[-.852,1.856,0],[-.957,1.937,0]],.05,metal);
      tube([[-.226,1.761,0],[.078,1.762,0],[.342,1.531,-.092],[.587,1.516,-.118],[.749,1.831,.001],[.591,2.069,.152],[.328,1.972,.184],[.299,1.652,.176],[.463,1.404,.153],[.721,1.372,.064],[.982,1.771,0],[1.231,1.774,0]],.092,metal,false,14,87);
      beam([1.218,1.774,0],[1.262,1.774,0],.099,metal,.101,24);
      beam([1.26,1.774,0],[1.269,1.774,0],.061,graphite,.062,24);
      block(1.143,1.887,0,.101,.048,.044,shadow);
      break;
    }
    case 'fynbos-1267316978':{
      frame(0,0,-.715);
      // The 2025 roll has 1,772 posts. The OSM outline is approximately
      // 29 by 17 m. Two crossed strips per timber keep the whole field
      // in a single mesh, with an open central aisle and clipped corners.
      const tones=['#8c5c3b','#72412b','#59382a','#78543e','#643d26'];
      for(let j=0;j<56;j++)for(let k=0;k<32;k++){
        const a=Math.min(j,55-j),b=Math.min(k,31-k);
        if(a+b<2||a+b===2&&a!==1)continue;
        const u=(j-27.5)*.495,v=(k-15.5)*.438+(k<16?-.873:.873);
        const y=grade(u,v)-.069,h=y+1.042+.892*random()+1.022*Math.pow(sin(.134*j+.101*k),2);
        const c=Math.floor(random()*5);
        for(let n=0;n<2;n++){
          const d=n?.041:0,e=n?0:.041;
          face([[u-d,y,v-e],[u+d,y,v+e],[u+d,h,v+e],[u-d,h,v-e]],tones[(c+n)%5]);
        }
        if(b===15){
          const z=v+Math.sign(-v)*.044;
          face([[u-.029,h-.324,z],[u+.029,h-.324,z],[u+.029,h-.062,z],[u-.029,h-.062,z]],'#9e7a54');
        }
      }
      for(let k of sides)contact(0,k*4.389,27.818,6.696,2.471);
      break;
    }
    case 'fynbos-7941374347':{
      const green='#144b42',light='#33695b',edge='#678979',glass='#f1e9bc';
      disk(0,0,-.117,.181,1.276,grey,1.272,36);
      around(4,a=>{
        const p=(r,h)=>radial(a+.774,r,h);
        const [x,,z]=p(.694,.099);
        disk(x,z,.047,.081,.287,green,.274,15);
        disk(x,z,.123,.013,.246,water,.246,15);
        hoop(x,.133,z,.265,.02,light,PI*.5,0,16);
        const [u,,v]=p(.424,.138);
        disk(u,v,.094,.079,.103,green,.077,10);
        tube([p(.424,.144),p(.418,.299),p(.516,.451),p(.48,.63)],.047,light,false,7,7);
        beam(p(.528,.42),p(.474,.669),.065,green,.112);
        tube([p(.069,1.282),p(.283,1.287),p(.34,1.472),p(.171,1.594),p(.061,1.543)],.023,green);
        beam(p(.068,1.246),p(.361,1.246),.027,light);
        oval(...p(.312,1.408),.044,.044,.044,light,0,0,7);
      });
      lathe([[.517,.326],[.561,.486],[.678,.841],[.846,.948],[.877,.978],[.927,.961],[.938,.901],[.808,.78],[.682,.113]],green,36);
      for(let [h,r] of [[.594,.586],[.844,.948],[.917,.976]])hoop(0,h,0,r,.024,light,PI*.5,0,36);
      disk(0,0,.831,.014,.816,water,.812,36);
      around(24,a=>facet(radial(a,.906,.765),.026,.046,.031,edge));
      lathe([[.599,.241],[.962,.209],[1.093,.121],[1.18,.093],[1.687,.093],[1.773,.146],[1.883,.091],[2.783,.077],[2.911,.152],[2.983,.205],[3.051,.167]],light,18);
      for(let [h,r] of [[1.068,.164],[1.213,.137],[1.631,.127],[1.76,.158],[1.827,.151],[2.793,.117],[2.859,.136],[3.033,.234]])disk(0,0,h,.035,r,green,r,18);
      disk(0,0,3.065,.48,.227,glass,.347,6);
      around(6,a=>{
        beam(radial(a,.23,3.051),radial(a,.36,3.562),.02,green);
        facet(radial(a,.153,2.957),.042,.088,.036,green);
      });
      lathe([[3.561,.389],[3.618,.386],[3.671,.26],[3.833,.071],[3.887,.041]],green,6);
      disk(0,0,3.849,.138,.056,light,.012,10);
      post(0,0,.945,.937);post(0,0,.175,3.985);
      break;
    }
    case 'fynbos-12357491677':{
      frame(0,0,.889);
      const rose='#be8678',ruddy='#945f51',chalk='#ded6be';
      slab(0,0,2.677,2.677,.181,slate);
      pedestal([[.181,2.334,2.334,.156,grey],[.337,2.078,2.078,.169,shade],[.506,1.823,1.823,.11,chalk],[.616,1.663,1.663,1.232,chalk],[1.848,1.766,1.766,.066,shade],[1.914,1.938,1.938,.109,chalk],[2.023,1.198,1.198,.18,alabaster]]);
      for(let k of sides)for(let t of sides){
        const a=.783*k,b=.783*t;
        disk(a,b,.626,1.21,.131,rose,.109,11);
        for(let h of [.619,.733,1.692,1.788])disk(a,b,h,.062,.151,alabaster,.143,11);
        disk(a,b,2.023,.189,.105,shade,.157,12);
        disk(a,b,2.187,.156,.18,chalk,.073,12);
        oval(a,2.359,b,.102,.075,.102,alabaster,0,0,9);
      }
      block(0,1.244,.841,1.097,1.01,.051,shade);
      block(0,1.244,.872,1.013,.93,.026,chalk);
      marks(0,1.224,.892,.838,.671,9,ruddy);
      lathe([[2.203,.519],[2.241,.521],[2.304,.428],[2.368,.362],[2.469,.382],[2.507,.348],[5.527,.254]],rose,26);
      for(let [h,r] of [[2.199,.508],[2.317,.43],[2.45,.412],[5.424,.332],[5.513,.377],[5.827,.489]])disk(0,0,h,.066,r,chalk,r,26);
      disk(0,0,5.56,.273,.321,alabaster,.432,16);
      for(let k of sides)for(let t of sides){
        hoop(.329*k,5.709,.346*t,.113,.035,shade,0,0,17);
        oval(.329*k,5.709,.346*t,.089,.089,.067,alabaster,0,0,9);
      }
      block(0,5.934,0,.926,.097,.926,alabaster);
      disk(0,0,5.969,.151,.216,chalk,.134,16);
      oval(0,6.231,0,.179,.179,.179,rose);
      block(0,6.67,0,.049,.657,.053,iron);
      block(0,6.788,0,.453,.056,.05,iron);
      contact(0,0,1.817,1.817,2.003);post(0,0,.37,5.926);
      break;
    }
    case 'fynbos-3176533262':{
      frame(0,0,.931);
      const cast='#b2b29f',dirt='#99978a';
      slab(0,0,1.114,1.791,.139,dirt);
      block(0,1.787,.493,1.016,3.422,.193,cast);
      beam([-.517,3.443,.497],[.507,3.443,.497],.157,dirt,.157,18);
      for(let k of sides){
        plate([[.504*k,.132,-.713],[.504*k,.132,.416],[.504*k,.53,.416]],[-k*.129,0,0],grey,cast);
        for(let j=0;j<27;j++){
          const h=.562+j*.095,z=k>0?.591:.395;
          block((random()-.5)*.91,h,z,.031+random()*.063,.026+random()*.103,.006,j%3?dirt:shade,0,.119*j);
        }
      }
      for(let j=0;j<12;j++){
        const h=.411+j*.211;
        const line=path(7,u=>[(u-.5)*.841,h+.083*sin(8*u+j)+.097*random(),.604+j*.00038]);
        tube(line,.011+(j%3)*.005,[graphite,'#538565','#425479','#c55b42',grey][j%5],false,5,13);
      }
      bar([-.326,1.582,.624],[.381,2.046,.624],.061,.02,patina);
      bar([.381,2.046,.624],[.137,2.041,.624],.061,.02,patina);
      bar([.381,2.046,.624],[.306,1.817,.624],.061,.02,patina);
      contact(0,.496,1.04,.236,3.62);
      break;
    }
    case 'fynbos-2415449003':{
      frame(0,0,-2.411);
      const olive='#495944',moss='#66785b';
      slab(0,0,1.513,5.278,.623,grey);
      for(let k of sides)slab(k*1.282,.492,1.072,1.606,.627,grey);
      block(0,.669,0,1.455,.091,5.172,shade);
      block(0,.669,.482,3.581,.093,1.563,shade);
      for(let k of sides){
        block(1.821*k,.342,.47,.013,.363,1.028,slate);
        bar([k*.47,1.483,.594],[k*.137,.806,-2.236],.179,.24,olive);
        const a=.989*k,y=1.527,z=.461;
        for(let s of sides)hoop(a+s*.068,y,z,.759,.055,iron,0,PI/2,26);
        hoop(a,y,z,.759,.084,olive,0,PI/2,26);
        around(12,t=>bar([a,y,z],[a,y+.744*cos(t),z+.744*sin(t)],.061,.053,moss));
        beam([a-.155,y,z],[a+.155,y,z],.126,olive,.128,16);
      }
      block(0,.837,-2.227,.709,.223,.345,olive);
      beam([-1.159,1.516,.464],[1.159,1.516,.464],.076,olive);
      block(0,1.667,.413,1.274,.443,.927,olive);
      for(let k of sides)block(k*.483,1.935,.56,.155,.492,.724,moss);
      beam([0,1.97,-.401],[0,2.928,2.267],.274,olive,.154,16);
      beam([0,2.887,2.164],[0,2.951,2.324],.191,moss,.193,18);
      beam([0,2.958,2.331],[0,2.966,2.351],.135,black,.134,16);
      bar([0,1.729,-.36],[0,2.491,1.713],.441,.261,olive);
      contact(0,.483,2.145,1.641,2.266);
      break;
    }
    case 'fynbos-1230192242':{
      frame(0,0,-.703);
      const sandstone='#bbad93',band='#96876e',metal='#455648',cloth='#3a4a42';
      slab(0,0,8.833,8.722,.26,grey);
      pedestal([[.26,8.331,8.231,.214,shade],[.474,7.937,7.817,.156,grey],[.63,7.513,7.342,.18,sandstone],[.81,7.128,3.43,.316,shade],[1.126,3.625,3.219,.604,sandstone],[1.73,3.075,2.784,.136,band],[1.866,2.92,2.706,.37,shade],[2.236,2.519,2.276,5.217,sandstone],[7.453,2.647,2.383,.173,band],[7.626,2.726,2.512,.244,shade],[7.87,2.482,2.237,.231,sandstone],[8.101,2.103,1.931,.141,band]]);
      for(let k of sides){
        block(0,3.92,k*1.142,1.798,2.692,.076,band);
        block(0,3.92,k*1.192,1.659,2.513,.054,metal);
        for(let j=-1;j<=1;j++)marks(j*.48,3.962,k*1.228,.386,1.928,17,shade);
        const a=k*2.704;
        block(a,2.136,0,1.561,2.032,1.831,sandstone);
        block(a,3.24,0,1.703,.191,1.972,shade);
        block(a,3.403,0,1.551,.143,1.827,metal);
        block(a,2.048,.942,1.073,1.366,.064,cloth);
        marks(a,2.041,.982,.754,1.079,11,shade);
        // Offset the two figures to distinguish the raised knee and lunge.
        for(let t of sides){
          const shift=t*k,lift=k>0&&t>0?.161:0;
          limb([a+.176*t,4.556,.045],[a+.281*t,4.018+lift,.384*shift],[a+.395*t,3.564,.517*shift],.146,metal,.489);
          oval(a+.381*t,3.555,.517*shift+.069,.099,.092,.17,metal,0,0,9);
        }
        profiles([[4.398,.284,.183,a],[4.876,.241,.163,a+.074*k,.097],[5.216,.318,.182,a+.131*k,.127],[5.329,.117,.088,a+.146*k,.17]],cloth,14);
        head(a+.153*k,5.52,.194,.323,metal,graphite,black,.113);
        oval(a+.151*k,5.609,.188,.183,.133,.173,patina,0,0,11);
        disk(a+.151*k,.19,5.59,.035,.236,metal,.243,15);
        limb([a-.127*k,5.123,.139],[a-.199*k,4.721,.333],[a+.103*k,4.879,.427],.097,metal,.529);
        limb([a+.347*k,5.133,.147],[a+.51*k,4.859,.173],[a+.424*k,5.178,.476],.105,metal,.528);
        bar([a-.439*k,4.437,.321],[a+.836*k,5.596,.529],.065,.069,edge);
      }
      oval(0,8.452,0,.471,.47,.47,cloth);
      profiles([[8.788,.203,.194],[9.076,.373,.321],[9.467,.415,.267,-.043,-.106],[9.879,.235,.193],[10.263,.334,.217],[10.344,.141,.13]],verdigris,30,.091);
      head(0,10.599,.092,.359,verdigris,patina,black,-.288);
      for(let k of sides){
        limb([.278*k,10.224,0],[.438*k,10.745,.139],[.263*k,11.164,.195],.087,metal,.584);
        for(let j=0;j<10;j++){
          const u=j/9,tip=[k*(.593+1.254*u),9.475+1.802*u,-.566+.359*u];
          plate([[.217*k,10.221,-.077],[k*(.328+u*.771),10.136+.661*u,-.317],tip,add(tip,[-.173*k,-.081,-.035])],[0,0,.066],j%2?patina:metal,cloth);
        }
      }
      hoop(0,11.489,.191,.368,.058,patina,0,0,31);
      around(18,a=>oval(.371*sin(a),11.489+.371*cos(a),.198,.039,.086,.055,verdigris,-a-.326,0,7));
      contact(0,0,7.191,2.16,3.321);contact(0,0,2.652,2.439,8.248);
      break;
    }
    case 'fynbos-2415449004':{
      frame(0,0,-2.918);
      const pat='#4d5747';
      slab(0,0,2.663,2.333,.16,slate);
      pedestal([[.16,2.304,2.1,.138,grey],[.298,2.116,1.932,.21,shade],[.508,1.921,1.733,.119,slate],[.627,1.676,1.542,1.841,'#a09b93'],[2.468,1.846,1.626,.117,grey],[2.585,1.927,1.722,.171,shade],[2.756,1.612,1.409,.162,slate],[2.918,1.137,1.034,.118,patina]]);
      marks(0,1.896,.779,1.093,.266,2,graphite);
      for(let k of sides){
        beam([.208*k,3.122,.163*k],[.132*k,4.189,.012],.103,pat,.156,10);
        oval(k*.202,3.099,.159*k+.044,.108,.069,.193,pat,0,0,10);
        bar([k*.207,3.203,k*.159+.104],[k*.144,3.917,.177],.016,.022,verdigris);
      }
      profiles([[3.808,.314,.229],[4.191,.269,.201],[4.359,.263,.194],[4.791,.312,.213],[4.893,.149,.143]],pat,19);
      for(let k of sides){
        plate([[.103*k,4.912,.113],[.212*k,4.748,.169],[.163*k,4.702,.205],[0,4.402,.224]],[0,0,.035],verdigris,patina);
        facet([.051*k,4.791,.211],.053,.037,.028,graphite);
      }
      for(let j=0;j<5;j++)oval(0,4.451-j*.082,.21,.022,.022,.018,patina,0,0,7);
      head(.041,5.112,.046,.358,verdigris,patina,graphite,-.129);
      oval(.031,5.241,-.017,.153,.103,.166,patina,0,0,11);
      for(let k of sides)bar([.041,5.053,.212],[.041+k*.086,5.032,.176],.021,.032,patina);
      limb([-.261,4.763,.042],[-.354,4.31,.054],[-.222,4.07,.26],.101,pat,.64);
      block(-.216,4.03,.322,.208,.333,.061,patina,-.204,.19);
      limb([.244,4.759,.033],[.468,4.873,.431],[.522,5.16,.813],.115,pat,.486);
      beam([.522,5.16,.813],[.531,5.241,.973],.027,verdigris,.016);
      break;
    }
    case 'fynbos-2415449005':{
      frame(0,0,-.71);
      const marble='#decdb0',side='#bba789',metal='#4a6352';
      disk(0,0,-.156,.388,3.827,grey,3.799,44);
      for(let i=0;i<4;i++)disk(0,0,.232+i*.162,.163,3.569-.234*i,marble,3.538-.234*i,44);
      post(0,0,3.816,.231);
      post(0,0,2.873,.877);
      around(8,a=>{
        const [x,,z]=radial(a+.393,2.089,0);
        block(x,1.014,z,.811,.271,.798,side,a+.393);
        disk(x,z,1.143,.173,.423,marble,.391,16);
        disk(x,z,1.314,3.062,.325,marble,.251,16);
        disk(x,z,4.343,.184,.271,side,.413,16);
        block(x,4.585,z,.811,.164,.811,marble,a+.393);
        post(x,z,.342,4.616);
      });
      disk(0,0,.88,.131,.861,side,.858,24);
      disk(0,0,1.008,.524,.661,marble,.628,24);
      post(0,0,.732,1.53);
      lathe([[4.676,1.644],[4.676,2.518],[4.738,2.59],[4.807,2.564],[4.847,2.478],[5.246,2.476],[5.297,2.654],[5.447,2.668],[5.518,2.476],[5.644,2.217],[5.973,1.928],[6.268,1.517],[6.438,1.062],[6.546,.731]],marble);
      disk(0,0,4.674,.129,1.655,side,1.651,36);
      disk(0,0,6.462,.18,1.469,side,1.391,32);
      disk(0,0,6.629,.107,1.262,metal,1.237,32);
      around(32,a=>block(...radial(a,2.493,5.034),.057,.238,.062,side,a));
      oval(.024,8.048,0,.369,.501,1.003,metal,0,.033,14);
      beam([.027,8.04,.592],[0,8.945,.975],.417,metal,.218,12);
      oval(0,8.845,1.149,.164,.186,.425,metal,0,.503,11);
      tube([[.026,8.184,-.805],[-.055,7.829,-1.131],[.122,7.115,-1.334]],.109,patina);
      for(let k of sides){
        chip([k*.091,8.994,1.022],[k*.182,9.227,1.089],.078,patina,.014);
        for(let t of sides){
          const p=[.194*k,7.329,.663*t-.108*k],q=[.182*k,6.779,.693*t+.057];
          beam([k*.157,8.039,.648*t],p,.202,metal,.087,8);
          beam(p,q,.094,metal,.063,8);
          oval(...q,.089,.064,.109,patina,0,0,7);
        }
        const x=k*.666;
        profiles([[7.65,.202,.177,x],[7.876,.169,.157,x],[8.291,.217,.141,x],[8.491,.129,.1,x]],metal,10);
        for(let t of sides)limb([x+.102*t,7.763,0],[x+.144*t,7.273,t*.169],[x+.186*t,6.821,t*.276],.104,metal,.519);
        head(x,8.68,.066,.304,metal,patina,black,-.163);
        limb([x-k*.167,8.369,0],[.44*k,8.738,-.053],[.04*k,9.346,-.029],.087,metal,.674);
        limb([x+k*.157,8.349,.037],[x+k*.246,8.108,.246],[.315*k,8.239,.781],.089,metal,.582);
      }
      break;
    }
    case 'fynbos-2415449006':{
      frame(0,0,-2.226);
      const alloy='#526755',low='#394d43';
      slab(0,0,2.356,2.356,2.014,'#8e887d');
      marks(0,1.227,1.182,.991,.213,2,edge);
      profiles([[2.014,.877,.918],[2.273,.823,.643,-.012,-.15],[2.721,.647,.584,-.076,-.196],[2.921,.418,.431,-.126,-.134]],low,8);
      profiles([[2.588,.452,.369,-.151,-.086],[2.847,.488,.321,-.107,-.116],[3.341,.376,.315,-.028,-.203],[3.672,.515,.334,-.068,-.252],[3.921,.219,.184,-.173,-.183]],alloy,10);
      limb([-.388,2.835,-.062],[-.51,2.733,.649],[-.406,2.168,.918],.224,alloy,.49);
      limb([.214,2.781,.052],[.499,3.019,.412],[.541,2.218,.841],.213,alloy,.499);
      for(let k of sides)oval(.461*k,2.124,.921,.129,.095,.207,low,0,0,9);
      limb([.312,3.666,-.131],[.639,3.193,.068],[.21,3.034,.297],.162,alloy,.591);
      limb([-.446,3.649,-.121],[-.59,3.287,.124],[-.051,3.081,.241],.174,alloy,.593);
      head(-.154,4.083,-.083,.46,verdigris,low,graphite,-.189);
      facet([-.147,3.921,.037],.118,.187,.153,low);
      contact(0,0,1.419,1.627,3.628);
      break;
    }
    case 'fynbos-2415449037':{
      frame(0,0,.841);
      const stone='#b2a496',army='#4a5141',brass='#888465';
      slab(0,0,2.234,2.021,.204,slate);
      pedestal([[.204,1.913,1.837,.156,grey],[.36,1.78,1.702,.113,shade],[.473,1.588,1.452,1.584,stone],[2.057,1.667,1.556,.138,grey],[2.195,1.771,1.608,.129,shade],[2.324,1.253,1.072,.106,patina]]);
      marks(0,1.363,.732,.972,.811,8,iron);
      for(let k of sides){
        const a=.148*k;
        oval(a,2.498,.136*k+.077,.089,.062,.144,patina,0,0,11);
        beam([a,2.49,k*.136],[a,2.953,k*.075],.059,patina,.093);
        beam([a,2.946,k*.075],[a,3.401,0],.089,army,.147);
        disk(a,k*.075,2.908,.039,.103,edge,.102,12);
      }
      profiles([[3.198,.306,.21],[3.502,.242,.176],[3.672,.214,.168],[4.007,.272,.167],[4.095,.111,.083]],army,17);
      profiles([[3.523,.255,.187],[3.614,.242,.177]],patina,16);
      block(.003,3.583,.194,.105,.065,.018,brass);
      for(let j=0;j<4;j++)block(.113,3.908+j*.018,.161,.101,.013,.031,brass);
      for(let h of [3.691,3.784,3.878,3.971])oval(0,h,.175,.017,.017,.012,brass,0,0,7);
      bar([-.174,4.038,.134],[.221,3.589,.133],.056,.05,patina);
      limb([.216,3.994,0],[.422,3.665,.007],[.236,3.537,.123],.091,army,.539);
      limb([-.217,4.004,0],[-.29,3.641,.068],[-.282,3.311,.125],.092,army,.531);
      head(0,4.255,.04,.285,army,patina,black,-.057);
      disk(0,.031,4.347,.131,.138,army,.182,16);
      disk(0,.028,4.481,.029,.189,patina,.159,16);
      oval(0,4.349,.156,.137,.024,.103,patina,0,0,10);
      facet([0,4.409,.194],.022,.035,.015,brass);
      for(let k of sides)bar([0,4.216,.181],[.078*k,4.195,.157],.023,.024,patina);
      break;
    }
    case 'fynbos-3720661022':{
      frame(0,0,1.168);
      const metal='#435545',dark='#2e4034',sun='#64745b';
      slab(0,0,2.841,4.693,.264,grey);
      pedestal([[.264,2.545,4.319,.28,shade],[.544,2.274,4.024,2.027,grey],[2.571,2.456,4.239,.151,shade],[2.722,1.973,3.966,.174,dark]]);
      marks(0,1.81,2.016,1.633,.603,4,iron);
      oval(0,4.748,-.013,.551,.699,1.481,metal,0,-.016,16);
      oval(0,4.805,-.86,.569,.694,.693,metal,0,0,12);
      beam([0,4.58,.836],[0,5.843,1.173],.641,metal,.309,14);
      oval(0,5.644,1.483,.238,.272,.639,sun,0,.564,15);
      for(let k of sides){
        beam([k*.119,5.799,1.222],[k*.192,6.179,1.248],.096,dark,.014);
        oval(.22*k,5.762,1.474,.029,.036,.043,dark,0,0,7);
        for(let j of sides){
          const front=j>0,shift=k*.239*j,lift=front&&k===-1?.308:0;
          const A=[.283*k,4.802,.93*j],B=[.302*k,3.933+lift,.97*j+shift],C=[.293*k,3.056+lift,.979*j+shift+.162];
          beam(A,B,front?.257:.347,metal,.139);
          beam(B,C,.129,sun,.091);
          oval(...B,.147,.171,.164,metal,0,0,9);
          disk(C[0],C[2]+.058,C[1]-.152,.169,.154,dark,.104,9);
        }
        tube([[k*.22,5.406,1.829],[k*.356,5.142,1.207],[k*.391,5.371,.861],[k*.149,5.932,.632]],.029,dark);
        limb([k*.263,5.371,0],[k*.568,5.043,.477],[k*.638,4.412,.295],.203,dark,.558);
        oval(k*.64,4.377,.375,.116,.088,.201,dark,0,0,10);
      }
      for(let j=-2;j<=2;j++)tube([[j*.071,5.036,-1.301],[j*.093,4.351,-1.704],[j*.057,3.424,-1.583],[j*.099,3.182,-1.686]],.071,dark);
      profiles([[5.131,.514,.379,0,-.046],[5.486,.479,.359],[5.853,.333,.287],[6.523,.451,.264],[6.682,.193,.172]],metal,19);
      profiles([[5.771,.368,.306],[5.883,.36,.302]],dark);
      limb([-.333,6.428,.027],[-.464,5.916,.201],[-.113,5.978,.618],.139,metal,.617);
      limb([.343,6.42,.018],[.426,5.892,-.011],[.371,5.44,.229],.139,metal,.616);
      head(-.017,6.973,.042,.464,sun,dark,graphite);
      oval(-.016,7.167,.012,.229,.134,.242,dark,0,-.139,12);
      for(let k of sides)tube([[0,6.898,.251],[k*.109,6.888,.219],[k*.151,6.827,.161]],.029,dark);
      contact(0,0,2.423,4.129,2.751);
      break;
    }
    case 'fynbos-4231939601':{
      frame(0,0,-.738);
      const cloak='#3b574d',shirt='#597263';
      slab(0,0,2.26,2.063,.252,grey);
      pedestal([[.252,1.982,1.831,.242,shade],[.494,1.686,1.63,.152,grey],[.646,1.51,1.36,3.19,'#978d85'],[3.836,1.742,1.626,.122,slate],[3.958,1.828,1.729,.143,shade],[4.101,1.405,1.276,.151,grey],[4.252,1.189,1.19,.112,patina]]);
      marks(0,3.067,.684,1.179,.496,4,iron);
      for(let k of sides){
        oval(k*.178,4.43,.169*k+.081,.119,.082,.179,patina,0,0,9);
        beam([k*.179,4.441,.169*k],[k*.14,4.971,.107*k],.076,patina,.117);
        beam([k*.144,4.928,.114*k],[k*.141,5.478,.027],.112,shirt,.188);
        beam([k*.14,4.91,.107*k],[k*.14,5.003,.107*k],.131,patina,.148);
      }
      profiles([[5.142,.372,.292,0,-.066],[5.641,.252,.176],[6.121,.33,.223],[6.214,.196,.127]],cloak,31,.049);
      profiles([[6.093,.244,.211],[6.216,.178,.179]],verdigris,33,.062);
      for(let k of sides)plate([[.189*k,6.154,.087],[.244*k,6.107,.146],[.054*k,5.871,.214],[0,6.191,.192]],[0,0,.041],shirt,patina);
      limb([-.251,6.102,.017],[-.391,5.612,.098],[-.466,5.418,.442],.118,cloak,.614);
      beam([-.472,5.498,.449],[-.554,4.349,.491],.021,patina,.012);
      oval(-.472,5.509,.449,.039,.033,.043,bronze,0,0,7);
      limb([.27,6.091,0],[.418,5.727,-.053],[.273,5.522,.211],.121,cloak,.621);
      bar([.242,5.627,.238],[.511,4.831,-.519],.064,.071,patina);
      head(0,6.434,.032,.367,shirt,patina,black,-.05);
      for(let j=-4;j<=4;j++)tube([[j*.038,6.549,.049],[j*.047,6.368,-.086],[j*.046,6.233,-.097]],.027,patina);
      disk(0,.014,6.595,.042,.393,patina,.402,24);
      disk(0,.014,6.619,.207,.211,cloak,.154,18);
      facet([0,6.328,.167],.074,.114,.064,patina);
      break;
    }
    case 'fynbos-5768105133':{
      frame(0,0,2.376);
      const hem='#cdcabc',ice='#f4f2e6';
      slab(0,0,2.619,2.517,.221,slate);
      pedestal([[.221,2.331,2.245,.193,grey],[.414,2.107,2.008,.255,shade],[.669,1.853,1.771,1.912,grey],[2.581,1.962,1.854,.124,shade],[2.705,2.069,1.946,.157,grey],[2.862,1.774,1.674,.155,alabaster]]);
      marks(0,1.841,.893,1.217,.491,3,iron);
      profiles([[3.017,.769,.751,0,-.079],[3.179,.671,.669,0,-.071],[3.743,.576,.59,0,-.049],[4.256,.431,.422],[4.518,.304,.295],[4.889,.349,.278],[5.05,.408,.241],[5.168,.161,.171]],white,42,.049);
      for(let k of sides){
        for(let j=0;j<6;j++){
          const u=j*.068;
          tube([[k*.31,5.063,-.034],[k*(.364+u*.28),4.591,.127-u],[k*(.491+u*.28),3.95,.286-u],[k*(.589+.338*u),3.065,.423-u]],.05,j%2?alabaster:ice);
        }
        for(let j=0;j<7;j++)facet([k*(.311-j*.044),5.068-.363*sin(PI*j/12),.136+.17*j/6],.033,.057,.042,hem);
      }
      limb([-.322,4.979,.027],[-.418,4.557,.108],[-.342,4.647,.494],.142,alabaster,.525);
      beam([-.335,4.42,.491],[-.401,5.419,.568],.027,hem,.019);
      oval(-.403,5.411,.571,.049,.062,.048,white);
      limb([.327,4.984,.009],[.44,4.593,.063],[.362,4.66,.431],.141,alabaster,.604);
      oval(.375,4.853,.474,.142,.142,.142,ice);
      block(.375,5.042,.474,.024,.16,.023,hem);block(.375,5.074,.474,.089,.022,.022,hem);
      head(0,5.391,.078,.319,white,shade,grey,.125);
      oval(0,5.431,-.045,.207,.187,.209,hem);
      disk(0,.049,5.516,.096,.166,alabaster,.213,24);
      around(10,a=>facet([.18*sin(a),5.638,.05+.18*cos(a)],.056,.129,.038,ice));
      oval(0,5.657,.051,.141,.131,.142,alabaster);
      break;
    }
    case 'fynbos-5782582727':{
      frame(0,0,-2.753);
      const coat='#535e50',bronze='#434d40';
      slab(0,0,2.121,1.982,.236,slate);
      profiles([[.208,.989,.869],[.681,.967,.85],[1.02,.769,.715,0,-.058],[1.286,.506,.484,-.122,-.143]],grey,9);
      plate([[-.39,.464,.837],[.399,.464,.837],[.391,.697,.802],[-.39,.697,.802]],[0,0,.038],edge,slate);
      marks(0,.543,.868,.618,.107,2,shade);
      profiles([[1.261,.479,.44,-.027,-.187],[1.612,.382,.329,-.075,-.232],[1.78,.358,.298,-.061,-.245]],bronze,11);
      profiles([[1.576,.354,.329,-.092,-.188],[1.73,.327,.299,-.062,-.174],[2.147,.265,.204,-.064,-.117],[2.429,.382,.225,-.053,-.046],[2.54,.154,.108,-.076,-.008]],coat,17);
      limb([-.268,1.698,-.007],[-.362,1.778,.464],[-.462,1.029,.529],.16,coat,.456);
      limb([.155,1.679,-.14],[.237,1.681,.351],[.386,.991,.512],.169,coat,.462);
      for(let k of sides){
        oval(.419*k,.994,.608,.111,.093,.216,bronze,0,.119,10);
        oval(.376*k,1.182,.534,.091,.128,.092,bronze,0,0,9);
        block(-.058+.161*k,2.287,.103,.131,.148,.061,bronze);
      }
      limb([-.343,2.386,-.071],[-.475,1.964,.101],[-.324,1.918,.452],.118,coat,.607);
      limb([.257,2.395,-.012],[.42,2.037,.062],[.456,2.047,.511],.116,coat,.632);
      tube([[.597,.352,.842],[.494,1.699,.586],[.443,2.111,.499],[.556,2.136,.448]],.029,darkBronze);
      head(-.059,2.766,.074,.367,verdigris,patina,graphite,.191);
      facet([-.057,2.612,.183],.072,.106,.094,bronze);
      contact(0,0,1.692,1.395,1.181);
      break;
    }
    case 'fynbos-6034061206':{
      frame(0,0,-1.019);
      const suit='#44544c',cuff='#5a6958';
      slab(0,0,1.454,1.4,.161,slate);
      pedestal([[.161,1.277,1.22,.135,grey],[.296,1.094,1.061,1.604,'#99938b'],[1.9,1.212,1.186,.091,slate],[1.991,1.314,1.231,.109,grey],[2.1,1.131,1.08,.116,patina]]);
      marks(0,1.321,.541,.838,.335,4,iron);
      for(let k of sides){
        const a=k*.166;
        oval(a,2.313,.066+a*.5,.114,.088,.207,patina,0,0,10);
        beam([a,2.343,.075*k],[.13*k,3.302,0],.106,suit,.149);
        bar([a,2.367,.18+.072*k],[.137*k,3.171,.157],.017,.013,cuff);
        limb([.296*k,3.909,0],[.376*k,3.582,-.146],[.066*k,3.403,-.339],.112,suit,.547);
      }
      profiles([[2.946,.325,.286,0,-.023],[3.369,.286,.204],[3.657,.252,.223],[3.891,.34,.208],[4.014,.188,.151]],suit,17);
      for(let k of sides){
        plate([[k*.099,4.033,.109],[k*.258,3.878,.153],[k*.196,3.834,.202],[.012,3.587,.221]],[0,0,.027],cuff,patina);
        facet([.043*k,3.919,.196],.07,.037,.041,graphite);
      }
      bar([0,3.641,.221],[0,2.958,.26],.018,.019,edge);
      disk(.099,-.421,3.312,.04,.241,graphite,.228,19);
      disk(.099,-.431,3.094,.234,.152,patina,.141,19);
      head(0,4.264,.059,.387,cuff,patina,black,.041);
      oval(-.014,4.386,-.023,.179,.121,.17,patina,0,0,10);
      for(let j=-2;j<=2;j++)tube([[.069*j,4.241,.209-.011*j*j],[.073*j,4.137,.22-.014*j*j],[.048*j,3.994+.038*Math.abs(j),.189]],.037,patina,false,6,6);
      break;
    }
    case 'fynbos-693966748':{
      frame(0,0,-.681);
      const veil='#ddd8ca';
      slab(0,0,4.276,4.267,.287,slate);
      pedestal([[.287,3.948,3.95,.251,grey],[.538,3.655,3.642,.249,slate],[.787,3.32,3.331,.25,grey],[1.037,2.995,2.974,.329,shade],[1.366,2.777,2.741,.263,grey],[1.629,2.504,2.433,.239,shade],[1.868,2.216,2.205,3.132,'#9d978c'],[5,2.443,2.441,.18,grey],[5.18,2.618,2.612,.217,shade],[5.397,2.304,2.284,.244,grey],[5.641,2.042,1.895,.172,alabaster]]);
      marks(0,3.587,1.107,1.735,.48,3,iron);
      for(let k of sides){
        oval(.243*k,5.907,.176*k+.127,.143,.121,.284,white,0,0,10);
        beam([.247*k,5.926,.172*k],[.161*k,7.284,.043],.119,white,.215);
      }
      profiles([[5.833,.849,.527,0,-.431],[6.312,.749,.429,0,-.42],[7.328,.691,.376,0,-.394],[8.021,.566,.289,0,-.252],[8.374,.443,.22,0,-.131]],veil,34,.081);
      profiles([[6.796,.455,.315],[7.276,.445,.359],[7.893,.431,.323],[8.165,.474,.248],[8.349,.281,.19]],white,19);
      limb([-.392,8.158,-.026],[-.577,7.648,.118],[-.237,7.328,.421],.16,white,.649);
      limb([.39,8.151,-.037],[.593,7.622,.102],[.484,7.146,.316],.161,alabaster,.632);
      oval(.513,6.97,.308,.258,.16,.282,alabaster,.379,0,13);
      for(let j=0;j<19;j++){
        const u=(j-9)/9;
        facet([u*.426,7.771+.486*u*u,.378-.161*u*u],.044,j===9?.127:.056,.049,shade);
      }
      for(let j=0;j<5;j++)bar([-.304,7.686-j*.121,.298],[.314,7.686-j*.121,.296],.019,.043,alabaster);
      head(0,8.699,.028,.49,white,shade,slate);
      oval(-.014,8.811,-.112,.219,.143,.167,alabaster,0,0,11);
      for(let j=-3;j<4;j++)tube([[j*.061,8.637,.238-j*j*.011],[j*.051,8.476,.211],[j*.03,8.362+.026*Math.abs(j),.185]],.038,alabaster);
      contact(0,0,3.243,3.242,1.389);contact(0,0,2.335,2.33,5.771);
      break;
    }
    case 'fynbos-1656872185':{
      frame(0,0,3.031);
      profiles([[-.09,4.093,1.636],[.054,4.093,1.636]],slate,33);
      // One group of portraits arranged on the pavement in a shallow arc.
      const robe='#4f493c',suit='#4b483b',brown='#67563f',dark='#342f27';
      for(let j=0;j<4;j++){
        const u=(j-1.5)*1.902,v=(j-1.5)**2*.239,turn=3.031;
        frame(u*cos(turn)+v*sin(turn),v*cos(turn)-u*sin(turn),turn-(j-1.5)*.204);
        const h=[1.913,1.654,1.827,1.971][j],c=[suit,robe,'#605644','#765d3e'][j];
        for(let k of sides){
          const a=k*.166;
          beam([a,.126,.033*k],[a,.999,0],.102,c,.14,9);
          oval(a,.116,.103+.031*k,.109,.069,.178,dark,0,0,8);
        }
        const s=h-.338;
        if(j===1){
          profiles([[.162,.338,.294],[.819,.283,.247],[1.076,.273,.21],[1.313,.308,.167],[1.394,.124,.126]],robe,28,.041);
          bar([0,1.392,.183],[0,.906,.237],.021,.023,brown);
          block(0,.847,.267,.026,.15,.021,amber);
          block(0,.886,.267,.112,.026,.022,amber);
          for(let k of sides)hoop(.077*k,h+.023,.155,.059,.009,dark,0,0,16);
          limb([-.244,s,0],[-.343,.959,.041],[-.089,.864,.295],.098,c,.588);
          limb([.238,s,0],[.348,.94,.054],[.048,.872,.294],.098,c,.583);
        }else{
          profiles([[.789,.356,.256],[1.176,.292,.229],[s,.323,.199],[s+.095,.169,.143]],c,13);
          for(let k of sides)plate([[k*.111,s+.098,.108],[k*.217,s-.034,.154],[0,s-.349,.226]],[0,0,.048],j===3?brown:patina,dark);
          if(!j){
            limb([-.241,s,0],[-.377,s-.367,.13],[-.263,1.069,.334],.113,suit,.592);
            limb([.243,s,0],[.368,s-.326,.114],[-.04,1.114,.334],.112,suit,.577);
            beam([-.244,.045,.349],[-.234,1.109,.346],.024,dark,.029);
            bar([-.287,1.138,.341],[-.098,1.138,.34],.041,.052,bronze);
          }else if(j===2){
            for(let k of sides)limb([k*.245,s,0],[.349*k,s-.308,-.118],[.086*k,.999,-.263],.12,c,.591);
          }else{
            for(let k of sides)limb([k*.248,s,0],[k*.356,s-.431,.032],[k*.343,.837,.11],.117,c,.546);
            for(let i=0;i<5;i++)bar([-.165,1.484-i*.107,.171],[.154,1.427-i*.106,.207],.015,.016,bronze);
          }
        }
        head(0,h,.033,j===1?.38:.409,brown,dark,black,0);
        if(j!==2)oval(0,h+.142,-.018,.173,j===3?.121:.091,.178,j===1?bronze:dark,-.024,0,9);
        post(0,0,.325,h+.187);
      }
      break;
    }
    case 'fynbos-ct2':{
      frame(0,0,-.675);
      slab(0,0,2.196,2.075,.181,grey);
      pedestal([[.181,1.924,1.848,.202,slate],[.383,1.766,1.676,.172,shade],[.555,1.587,1.486,1.544,grey],[2.099,1.668,1.56,.153,shade],[2.252,1.712,1.698,.158,grey],[2.41,1.284,1.17,.154,alabaster]]);
      marks(0,1.43,.752,.976,.553,6,iron);
      for(let k of sides){
        beam([k*.203,2.652,.168*k],[k*.161,3.762,0],.11,white,.164);
        oval(k*.204,2.625,.168*k+.1,.114,.081,.206,alabaster,0,0,10);
      }
      profiles([[3.236,.373,.319,0,-.052],[3.662,.347,.267],[3.978,.246,.237],[4.345,.316,.209],[4.542,.211,.178]],alabaster,19);
      for(let k of sides){
        plate([[k*.133,4.561,.106],[k*.231,4.378,.149],[k*.184,4.33,.183],[0,4.055,.241]],[0,0,.052],white,shade);
        facet([k*.053,4.447,.211],.051,.058,.034,shade);
        for(let j=0;j<4;j++)oval(k*.097,4.112-j*.113,.234,.023,.023,.023,white,0,0,7);
      }
      limb([-.292,4.369,0],[-.392,3.903,-.048],[-.329,3.487,.189],.132,white,.568);
      beam([-.441,3.371,.22],[-.208,3.618,.201],.047,alabaster);
      disk(.483,.043,2.55,1.065,.179,alabaster,.161,13);
      for(let j=0;j<2;j++)block(.482,3.644+j*.086,.069,.336,.085,.382,j?white:shade,.346-j*.651);
      limb([.297,4.356,.012],[.411,4.048,.102],[.475,3.832,.087],.13,white,.564);
      head(0,4.837,.054,.41,white,shade,grey,-.098);
      oval(-.012,4.993,-.046,.198,.115,.184,alabaster,.139,.15,12);
      for(let k of sides)oval(.15*k,4.809,.093,.046,.099,.071,alabaster,0,0,8);
      break;
    }
    case 'fynbos-ct3':{
      const pale='#cec8b8',moss='#908b74';
      disk(0,0,-.061,.104,1.414,'#b8a98e',1.42,32);
      pedestal([[.043,.873,.869,.129,grey],[.172,.795,.792,.074,pale]]);
      lathe([[.227,.376],[.287,.349],[.353,.217],[.441,.155],[.486,.179],[.542,.142],[1.187,.146],[1.222,.185],[1.281,.161],[1.37,.304],[1.412,.336]],pale,19);
      block(0,1.457,0,.721,.114,.721,moss);
      block(0,1.551,0,.696,.087,.696,pale);
      for(let k of sides)for(let n of sides)block(k*.241,1.803,n*.241,.088,.426,.088,pale);
      block(0,2.003,0,.629,.056,.629,moss);
      // Upturned eaves surrounding a hollow lantern chamber.
      around(4,t=>{
        const p=(u,v)=>{
          const r=.507-.436*v,w=u*r;
          return [w*cos(t)+r*sin(t),2.083+.239*v*v+.046*u*u*(1-v)**2,r*cos(t)-w*sin(t)];
        };
        grid(10,5,(u,v)=>p(2*u-1,v),pale);
        grid(10,1,(u,v)=>addY(p(2*u-1,0),-.071*v),moss);
        face([addY(p(-1,0),-.071),addY(p(1,0),-.071),[0,1.988,0]],shade);
      });
      disk(0,0,2.289,.083,.143,pale,.092,13);
      oval(0,2.441,0,.109,.122,.109,pale);
      disk(0,0,2.527,.112,.061,moss,.006,12);
      contact(0,0,.798,.797,2.578);
      break;
    }
    case 'fynbos-ct4':{
      frame(0,0,-1.57);
      const rose='#b47e72',fawn='#e3ddd1';
      // City of Cape Town, Garden walk stop 15. Commons Rutherfoord
      // Fountain 01/02 (2018-03-02) and Keen, Under Devil's Peak p.38.
      // Estimate the six-sided footing from the broad front and angled
      // returns. Keep the original approach, figure and inscription axis.
      const radius=1.32,flat=radius*cos(PI/6),step=.165;
      const hex=(r,y)=>path(6,u=>radial(tau*u+PI/6,r,y));
      // Ossewa, 2018-03-02, Rutherfoord Fountain at Company's Garden
      // views 01 (scroll edge) and 02 (front, basin and stone swags).
      // Keep the footprint fixed. Roll the exposed rim into the walking top.
      const foot=hex(radius,step-.017),lip=hex(radius-.018,step);
      const bottom=Math.min(-.12,...foot.map(([u,,v])=>grade(u,v)-.08));
      const skirt=hex(radius,bottom);
      // The three inscribed rectangles share one top and exactly cover
      // the hexagon without projecting a wall across its corners.
      for(let j=0;j<3;j++)contact(0,0,radius,2*flat,step,j*PI/3);
      const inset=hex(radius-.12,step);
      face(inset,'#857d76');
      for(let j=0;j<6;j++){
        const k=(j+1)%6;
        face([skirt[j],skirt[k],foot[k],foot[j]],'#665f5b');
        face([foot[j],foot[k],lip[k],lip[j]],'#988b85');
        face([lip[j],lip[k],inset[k],inset[j]],'#a59d91');
      }
      block(0,step+.001,(flat+.44)/2,.014,.002,flat-.44,'#534c46');
      // Short run of the photographed hexagonal paving around the stone.
      // Sample the walk at each corner, without a new raised floor.
      const tile=.128,pitch=tile*Math.sqrt(3);
      for(let i=-9;i<=9;i++)for(let j=-8;j<=8;j++){
        const u=1.5*tile*i,v=pitch*(j+(i%2)*.5);
        if(Math.hypot(u,v)>work.radius-tile)continue;
        if(Math.max(Math.abs(v),Math.abs(u)*cos(PI/6)+Math.abs(v)/2)<flat-.1)continue;
        face(hex(tile-.002,0).map(([a,,b])=>[u+a,grade(u+a,v+b)+.018,v+b]),
          ['#a89d90','#b8afa4','#ada497'][Math.abs(i*7+j*11)%3]);
      }
      // A narrow projecting toe and rounded moulding below the inscription.
      disk(0,0,step,.033,.451,'#58544c',.451,36);
      disk(0,0,step+.033,.172,.439,'#817b70',.434,36);
      lathe([[.37,.434],[.382,.445],[.405,.441],[.434,.407],
        [.453,.369],[.453,.292]],'#afa291',40);
      disk(0,0,.453,.386,.294,'#c9ac92',.294,40);
      // Shallow curved inscription and curled edges under the basin.
      for(let j=0;j<11;j++){
        const arc=[.36,.55,.73,.83,.8,.76,.72,.68,.57,.42,.19][j];
        const y=.773-j*.027;
        for(let k=-4;k<=4;k++){
          const a=k*arc/4.6;
          block(...radial(a,.296,y),.054*arc,.009,.004,'#654f42',a);
        }
      }
      for(const sign of sides){
        const a=sign*.94;
        for(const y of [.461,.803])
          hoop(...radial(a,.307,y),.055,.018,'#d8bfa6',0,a,16);
      }
      disk(0,0,.82,.089,.31,'#d3baa2',.435,32);
      post(0,0,.451,.453,step);
      post(0,0,.294,.82,.453);
      post(0,0,.435,.909,.82);
      lathe([[.884,.398],[.936,.704],[.991,.827],[1.136,.847],
        [1.159,.83],[1.188,.853],[1.21,.846],[1.21,.774],
        [1.16,.764],[1.042,.709],[1.018,.327]],rose,44);
      disk(0,0,1.027,.012,.704,'#716651',.704,44);
      // Follow the flare in short bands. No radius-sized column down
      // to paving, and no invisible seat or interaction in the basin.
      post(0,0,.704,.936,.884);
      post(0,0,.827,.991,.936);
      // The overhanging rim meets the torso before the feet reach the stem.
      if(store)store.add({x:x+offset.x,z:z+offset.z,r:.853,lo:offset.y+base+.991,
        top:offset.y+base+1.21,kind:"thing",fixed:true,crossbar:true});
      disk(0,0,1.039,.478,.321,alabaster,.293,32);
      for(let h of [1.04,1.417,1.526])disk(0,0,h,.067,.408,fawn,.393,18);
      // Swags descend from the front boss. No replacement taps or cups.
      disk(0,0,1.576,.166,.399,alabaster,.38,24);
      for(const k of sides){
        const swag=t=>radial(k*(.09+t*1.29),.404,1.687-.153*sin(t*PI*.58));
        tube(path(12,(_,j)=>swag(j/11)),.041,'#d3c6ad');
        for(let j=0;j<6;j++){
          const [a,h,b]=swag((j+.5)/6);
          oval(a,h,b,.047,.052,.049,fawn,k*.38,0,9);
        }
      }
      oval(0,1.69,.402,.06,.05,.037,alabaster,0,0,10);
      for(let j=0;j<3;j++)oval(0,1.617-j*.054,.399,.042-j*.005,.039,.033,fawn,0,0,9);
      // Walking and jumping contacts follow the existing robe profile.
      // Retain bowl access around the shaft and the openings under the arms.
      post(0,0,.321,1.417,1.21);
      post(0,0,.408,1.742,1.417);
      post(0,0,.33,1.857,1.742);
      post(-.04,0,.287,2.222,1.857);
      post(-.05,0,.224,2.571,2.222);
      post(0,0,.182,2.797,2.571);
      contact(.04,0,.51,.29,3.141,0,2.797);
      post(.04,.016,.145,3.33,3.141);
      post(.04,0,.145,3.708,3.33);
      profiles([[1.728,.329,.333],[1.857,.301,.311],[2.222,.253,.264,-.073],[2.571,.211,.183,-.029],[2.797,.169,.144,.023],[3.141,.253,.137,.051],[3.233,.112,.119,.038]],fawn,38,.088);
      head(.034,3.482,.041,.308,white,shade,grey,.163);
      oval(.048,3.573,-.042,.151,.135,.151,alabaster,.157,0,10);
      limb([-.139,3.141,.021],[-.268,2.856,.147],[-.234,2.924,.421],.079,white,.614);
      oval(-.262,2.973,.43,.137,.058,.129,alabaster);
      limb([.237,3.132,0],[.298,2.791,.064],[.284,2.614,.219],.079,white,.571);
      oval(.26,2.417,.209,.112,.149,.12,alabaster);
      disk(.263,.203,2.508,.125,.061,alabaster,.077,13);
      hoop(.342,2.543,.211,.079,.018,white);
      post(.26,.209,.112,2.633,2.268);
      post(-.262,.43,.137,3.031,2.915);
      break;
    }
    case 'fynbos-ct5':{
      frame(0,0,-2.452);
      const clay='#d8cfb6',metal='#343833';
      for(let k of sides){
        const u=k*1.002;
        slab(u,0,.749,.824,.407,grey);
        block(u,1.621,0,.563,2.451,.658,alabaster);
        for(let h of [.396,.569,2.603,2.806])block(u,h,0,.667,.081,.751,clay);
        block(u,2.91,0,.751,.164,.787,white);
        disk(u,0,2.979,.158,.187,clay,.127,11);
        oval(u,3.187,0,.153,.159,.153,alabaster);
        contact(u,0,.612,.69,2.911);
      }
      const arc=path(21,(_,j)=>[1.027*cos(PI*j/20),2.714+.917*sin(PI*j/20),0]);
      for(let i=0;i<20;i++)bar(arc[i],arc[i+1],.141,.21,clay);
      bar([-.901,2.921,0],[.903,2.921,0],.103,.116,metal);
      disk(0,0,2.52,.853,.043,graphite,.046,11);
      lathe([[1.736,.444],[1.794,.456],[1.914,.361],[2.163,.294],[2.388,.267],[2.467,.245],[2.531,.115]],metal,29);
      for(let h of [1.796,2.367])hoop(0,h,0,h<2?.428:.271,.031,bronze,PI*.5);
      oval(0,1.701,0,.069,.114,.068,metal,0,0,10);
      block(-1.006,1.274,.338,.423,.497,.022,graphite);
      marks(-1.006,1.253,.359,.357,.314,7,shade);
      break;
    }
    case 'fynbos-ct12':{
      frame(0,0,-.754);
      const c='#3b4942',high='#576958',dark='#2c3232';
      slab(0,0,1.623,1.623,1.494,'#8d877d');
      block(0,1.207,.821,.548,.216,.027,dark);
      marks(0,1.199,.839,.426,.134,3,amber);
      profiles([[1.489,.461,.357],[1.652,.481,.396],[1.841,.393,.359],[2.139,.614,.467],[2.442,.707,.524],[2.853,.648,.463],[3.088,.486,.397],[3.193,.231,.119]],c,24);
      oval(-.126,2.421,.162,.526,.461,.389,high,-.406,-.021,15);
      oval(.257,2.556,.174,.349,.478,.317,c,.211,.367,13);
      for(let k of sides){
        oval(.392*k,3.314,.083,.203,.513,.131,c,-k*.522,.116,15);
        oval(.425*k,3.33,.131,.123,.431,.102,high,-k*.522,.031,14);
        oval(.267*k,3.013,.298,.293,.121,.171,dark,-k*.263,0,12);
        oval(.137*k,3.119,.383,.033,.031,.021,bronze,0,0,7);
        tube([[.471*k,2.011,.111],[.697*k,2.42,.013],[.56*k,2.802,-.195],[.282*k,3.157,-.189]],.058,high);
      }
      oval(0,3.123,.302,.217,.289,.219,c,.261,.289,17);
      facet([0,3.111,.513],.096,.166,.124,high);
      contact(0,0,1.139,.907,3.286);
      break;
    }
    case 'fynbos-ct13':{
      frame(0,0,-1.438);
      const edge='#77878f';
      // The steel shapes are freestanding around a clear central route.
      const arch=path(23,(_,j)=>{
        const a=PI*j/22;
        return [2.263*cos(a)-.384,1.988+2.811*sin(a),-.606];
      });
      for(let j=0;j<22;j++){
        const a=arch[j],b=arch[j+1];
        bar(a,b,.179,1.107,silver);
        bar(add(a,[0,0,.566]),add(b,[0,0,.566]),.131,.034,shine);
      }
      for(let a of [-2.647,1.879]){
        slab(a,-.61,.357,1.197,.162,edge);
        block(a,1.058,-.605,.163,1.953,1.118,silver);
        contact(a,-.605,.177,1.141,2.11);
      }
      for(let z of [.639,.936])hoop(-1.524,1.798,z,1.687,.108,shine,0,0,47);
      grid(42,1,(u,v)=>[-1.524+1.787*cos(tau*u),1.798+1.787*sin(tau*u),.639+.297*v],steel);
      beam([2.482,1.287,-.042],[2.482,1.287,.211],1.026,steel,1.026,32);
      beam([2.482,1.287,.211],[2.482,1.287,.246],.933,silver,.932,32);
      bar([1.645,.042,.143],[3.318,2.91,-.119],.161,.201,shine);
      bar([-.978,3.836,-.961],[2.762,2.996,-.963],.216,.172,steel);
      for(let i=0;i<27;i++){
        const u=i/26;
        bar([.08+u*2.291,2.628,-1.006],[.263+u*2.291,3.579-u*.511,-1.006],.016,.014,edge);
      }
      for(let j=0;j<9;j++){
        const t=j/8;
        bar([.079+t*.185,2.628+t*.95,-1.006],[2.371+t*.185,2.628+t*.441,-1.006],.014,.017,steel);
      }
      contact(2.461,.119,1.876,.291,2.415);
      contact(-1.52,.829,2.26,.354,.323);
      break;
    }
    case 'fynbos-ct14':{
      frame(0,0,-.771);
      const rod='#586064',body='#e3ce9a',fur='#d1ab71';
      slab(0,0,1.661,.941,.161,slate);
      for(let k of sides)for(let i of sides)bar([k*.576,.163,i*.302],[k*.225,3.629,i*.236],.053,.05,rod);
      for(let j=0;j<9;j++)block(0,.22+j*.407,0,1.196-j*.087,.047,.352,edge);
      for(let [x,h,r,z] of [[.011,1.021,.502,.409],[.309,3.028,.413,.201],[-.33,3.209,.366,-.183]]){
        hoop(x,h,z,r,.031,iron);
        around(8,a=>beam([x,h,z],[x+r*sin(a),h+r*cos(a),z],.009,steel,.009,6));
        beam([x,h,-.359],[x,h,.433],.041,graphite);
      }
      bar([-.39,.987,.443],[.37,3.119,.311],.019,.018,amber);
      bar([.424,1.082,.411],[-.386,3.09,.283],.019,.019,amber);
      bar([-1.318,3.602,.032],[1.318,3.602,.026],.054,.094,rod);
      beam([0,3.044,.031],[-1.241,3.595,.037],.031,edge);
      beam([0,3.044,.031],[1.241,3.595,.037],.031,edge);
      const hip=[.551,3.987,.016],shoulder=[.706,4.327,.036];
      beam(hip,shoulder,.076,body,.098);
      oval(.816,4.47,.035,.081,.103,.089,body,0,0,9);
      for(let k of sides){
        limb(hip,[.568+.264*k,3.918+.078*k,.081*k],[.491+.323*k,3.693-.04*k,.103*k],.044,body);
        limb(shoulder,[.727-.153*k,4.271,.074*k],[.781-.211*k,4.314-.179*k,.098*k],.038,body);
        for(let j of sides){
          const p=[-.725+j*.243,3.967,.059*k],q=add(p,[j*.163,.019-.096*k,.036*k]);
          limb(p,q,add(q,[.213*j,-.201,0]),.048,fur);
        }
      }
      oval(-.712,3.974,0,.369,.125,.153,fur);
      oval(-.406,4.028,.031,.179,.168,.127,bronze);
      oval(-.278,4.031,.053,.096,.103,.105,fur);
      beam([-.248,4.026,.032],[-.143,4.013,.032],.052,fur,.036);
      tube([[-1.016,3.983,0],[-1.193,4.013,0],[-1.34,4.254,0],[-1.435,4.204,0]],.018,fur);
      contact(0,0,1.164,.653,2.381);
      break;
    }
    case 'fynbos-ct120':{
      const seams='#554636';
      // Different folds and proportions in the pair of speaking platforms.
      for(let [u,v,t,w,h,d,c] of [[-.671,-.497,-.714,.809,.492,.643,'#614c38'],[.638,.511,-.582,.671,.664,.677,'#a58a60']]){
        frame(u,v,t);
        const base=grade(0,0);
        block(0,base+h*.5-.024,0,w,h+.048,d,c);
        contact(0,0,w,d,base+h);
        for(let k of sides){
          const p=[[-w*.494,base+h,.02*k],[w*.499,base+h,.009*k],[w*.495,base+h,k*d*.493],[-w*.483,base+h,k*d*.483]];
          plate(p,[0,.013,0],seams,bronze,c);
          block(k*w*.496,base+h*.499,d*.499,.024,h,.018,seams);
          for(let j=0;j<4;j++)bar([-.257+j*.123,base+h-.038,k*d*.501],[-.233+j*.119,base+h-.097,k*d*.501],.009,.007,bronze);
        }
        bar([-.49*w,base+h+.011,.004],[.49*w,base+h+.012,.002],.008,.017,seams);
        for(let j=0;j<13;j++){
          const a=w*(random()-.5)*.703,z=d*(random()-.5)*.758;
          bar([a,base+h+.015,z],[a+random()*.063,base+h+.016,z+.024],.005,.004,amber);
        }
      }
      break;
    }
    case 'fynbos-ct18':{
      frame(0,0,-.71);
      // An incomplete circle on each side leaves the through-route clear.
      for(let j=0;j<17;j++){
        const k=j<9?1:-1,t=k<0?j-9:j,u=t/(k<0?7:8),a=PI*(u-.5);
        const x=(3.721+.21*cos(j*2.7))*sin(a),z=k*(1.203+1.187*cos(a)+.229*sin(j*2.262));
        const h=.427+.246*(1+sin(j*2.138)),r=.248+.084*cos(j*1.09)**2,y=grade(x,z);
        disk(x,z,y-.147,h+.144,r,j%3?'#aaa497':'#b4afa2',r,15);
        disk(x,z,y+h-.009,.025,r,shade,r-.021,15);
        post(x,z,r,y+h);
        for(let b=0;b<17;b++){
          const theta=.324*b+.861*j;
          block(x+r*sin(theta),y+h-.098,z+r*cos(theta),.026+.038*random(),.014+random()*.035,.014,edge,theta);
        }
      }
      break;
    }
    case 'fynbos-ct20':{
      frame(0,0,.857);
      const seat='#936241',support='#a69f92';
      // The two period labels are part of Sauls's memorial.
      const letters={W:'60428',H:'06 35 28',I:'68 71 02',T:'68 71',E:'8602 35',S:'863520',O:'06820',N:'0628',L:'602',Y:'64 84 41','-':'35'};
      for(let k of sides){
        const a=2.034*k;
        for(let i of sides){
          slab(a+.846*i,0,.159,.723,.403,support);
          bar([a+.846*i,.331,-.209],[a+.846*i,.893,-.302],.071,.071,iron);
          bar([a+.846*i,.387,-.292],[a+.846*i,.386,.312],.063,.061,iron);
        }
        for(let j=0;j<5;j++)block(a,.45,-.235+j*.116,2.141,.069,.107,j%2?seat:'#a67148');
        for(let j=0;j<3;j++)block(a,.591+j*.143,-.191-.027*j,2.154,.129,.055,seat,0,0,-.157);
        for(let j=0;j<3;j++)for(let i of sides)beam([a+i*.846,.591+j*.143,-.25-.027*j],[a+i*.846,.591+j*.143,-.152-.027*j],.014,slate,.014,6);
        const label=k<0?'WHITES ONLY':'NON-WHITES ONLY';
        for(let j=0;j<label.length;j++){
          const p=n=>[a+(j-label.length*.5)*.104+.034*(n%3),.833+.033*Math.floor(n/3),-.201-.005*Math.floor(n/3)];
          for(let piece of (letters[label[j]]||'').split(' '))for(let t=1;t<piece.length;t++)bar(p(+piece[t-1]),p(+piece[t]),.01,.01,alabaster);
        }
        for(let t of [-1,1])marks(a+.412*t,.592,-.157,.654,.078,4,cream);
        contact(a,0,2.144,.61,.469);
        contact(a,-.24,2.144,.114,.914);
      }
      break;
    }
    case 'fynbos-ct21':{
      frame(0,0,.936);
      const purple='#67377f',deep='#392041',iris='#b879c6';
      for(let k of sides){
        const a=k*.77;
        slab(a,0,.259,.269,.143,slate);
        block(a,1.156,0,.069,2.292,.069,iron);
        contact(a,0,.113,.114,2.235);
      }
      block(0,1.679,0,1.927,1.241,.128,iron);
      for(let k of sides)block(0,1.678,k*.068,1.813,1.129,.014,'#e7d6e1');
      // Simplified silhouette of the water cannon in a violet street scene.
      for(let j=0;j<11;j++){
        const a=(j-5)*.151,h=.181+.316*random();
        block(a,1.316+h/2,.079,.141,h,.007,'#c8acca');
        block(a,1.324+h*.68,.084,.077,.047,.006,iris);
      }
      plate([[-.584,1.381,.095],[-.714,1.643,.095],[-.279,1.771,.095],[.597,1.747,.095],[.651,1.438,.095]],[0,0,.014],purple,deep);
      block(.253,1.617,.118,.418,.133,.016,deep);
      for(let i=0;i<5;i++)block(.099+i*.078,1.627,.129,.014,.118,.008,iris);
      block(-.249,1.752,.112,.19,.077,.013,deep);
      bar([-.345,1.758,.119],[-.564,1.841,.119],.024,.017,deep);
      for(let k of sides){
        for(let j=0;j<2;j++){
          const r=j?.054:.139;
          beam([k*.397,1.399,.104+j*.029],[k*.397,1.399,.131+j*.029],r,j?iris:deep,r,16);
        }
        beam([k*.608,2.021,.102],[k*.608,2.021,.124],.141,purple,.141,24);
        facet([k*.61,2.053,.132],.049,.061,.012,white);
      }
      for(let j=0;j<6;j++)tube([[-.562,1.847,.108],[-.696,1.949,.119],[-.814,2.081-.046*j,.123]],.007,iris);
      marks(.033,2.018,.089,.684,.207,5,deep);
      marks(0,1.683,-.083,1.467,.863,17,purple);
      contact(0,0,1.949,.166,2.308,0,1.041);
      break;
    }
    case 'fynbos-ct26':{
      frame(0,0,1.303);
      const paint='#bf3024',inner='#78271c';
      const steelPlate=(line,z,d)=>relief(line,z,d,paint,.023);
      // The long break in the torso traces the Rift, including a second
      // short fork on the far side. The paired plates leave real sky in it.
      steelPlate([[-.901,.042],[-.327,.042],[-.151,1.606],[.048,2.831],[.152,3.389],[-.209,3.834],[-.714,3.426],[-.809,2.314]],-.043,.228);
      steelPlate([[.441,.037],[1.131,.037],[1.018,.438],[.79,2.246],[.737,3.704],[.103,3.779],[-.011,3.032],[.279,1.981]],.012,.224);
      steelPlate([[-.708,3.079],[.681,3.143],[.842,3.718],[.557,4.054],[.387,4.08],[.079,3.699],[-.073,4.129],[-.483,4.179]],.052,.241);
      steelPlate([[-.693,3.583],[-.023,3.667],[-.349,4.379],[-.219,4.734],[-.553,5.311],[-.267,5.69],[-.426,6.119],[-.75,6.567],[-1.041,6.501],[-1.205,6.033],[-.976,5.21]],.112,.243);
      steelPlate([[.143,3.716],[.796,3.721],[1.28,5.844],[1.052,6.301],[.766,6.584],[.224,6.651],[.161,5.929],[.519,5.513],[.078,5.059],[.177,4.622],[.028,4.464]],.158,.246);
      steelPlate([[-.478,6.111],[-.314,5.792],[-.091,6.095],[.226,5.81],[.647,6.538],[.156,6.924],[-.312,6.912],[-.752,6.551]],.206,.239);
      steelPlate([[-.981,6.445],[-1.319,6.167],[-1.477,5.06],[-1.287,3.896],[-1.042,3.553],[-.936,3.784],[-1.015,4.987],[-.732,6.214]],.033,.199);
      steelPlate([[.671,6.441],[1.313,5.972],[1.417,4.968],[1.216,3.739],[1.514,3.542],[1.662,3.889],[1.859,5.248],[1.708,6.129],[.94,6.539]],.105,.209);
      steelPlate([[-.343,6.683],[.204,6.794],[.124,7.378],[-.287,7.324]],.324,.257);
      steelPlate([[-.309,6.993],[-.628,7.34],[-.597,7.791],[-.304,7.952],[.102,7.976],[.329,7.723],[.422,7.394],[.198,7.096]],.404,.241);
      bar([.099,4.486,.394],[.193,4.816,.431],.053,.021,inner);
      slab(-.617,0,.685,.42,.107,paint);
      slab(.786,0,.712,.413,.104,paint);
      for(let k of sides)contact(.71*k,0,.496,.349,3.281);
      break;
    }
    case 'fynbos-ct28':{
      frame(0,0,2.98);
      const stone='#a49f94',dark='#828078',bronzeEdge='#769480';
      slab(0,0,1.958,1.743,.129,dark);
      pedestal([[.128,1.707,1.501,.151,shade],[.277,1.239,1.107,.119,dark],
        [.392,1.087,.961,.084,stone],[.471,.994,.874,1.368,stone],
        [1.838,1.073,.946,.073,dark],[1.908,1.246,1.011,.153,shade],
        [2.06,1.109,.927,.064,stone],[2.119,1.047,.633,.061,patina]]);
      contact(0,0,1.082,.942,2.129);
      marks(0,1.215,.439,.688,.827,10,graphite);
      marks(0,1.163,-.439,.607,1.13,19,graphite);
      block(0,.542,.448,.419,.125,.018,darkBronze);
      marks(0,.541,.46,.393,.082,4,cream);
      // Long fine stem, rolled gunwales and a series of curved sail panels.
      const stations=[[-.899,2.452,.021,.178],[-.761,2.242,.185,.327],[-.438,2.143,.283,.365],
        [.083,2.139,.295,.341],[.506,2.186,.235,.352],[.802,2.342,.118,.268],[.965,2.644,.012,.057]];
      for(const k of sides){
        const hull=(j,v)=>{
          const [a,h,w,t]=stations[j];
          return [a,h+t*v,k*w*(.25+.75*Math.sin(1.59*v))];
        };
        grid(stations.length-1,5,(u,v)=>hull(Math.round(u*6),v),patina);
        for(let j=0;j<6;j++){
          bar(hull(j,1),hull(j+1,1),.039,.044,bronzeEdge);
          bar(hull(j,.676),hull(j+1,.676),.023,.023,verdigris);
          if(k>0)for(let level of [0,1]){
            const p=hull(j,level),q=hull(j+1,level);
            face([p,q,[q[0],q[1],-q[2]],[p[0],p[1],-p[2]]],patina);
          }
        }
      }
      for(const [a,top,w,n] of [[-.548,3.537,.44,2],[-.067,3.919,.596,3],[.509,3.691,.509,3]]){
        const root=[a,2.404,0],tip=[a-.042,top,0];
        beam(root,tip,.03,patina,.015,7);
        for(let j=0;j<n;j++){
          const h=(top-2.766)/n,cap=top-.09-j*h,span=w*(.688+.3*(j+1)/n);
          bar([a-span*.56,cap,-.078],[a+span*.51,cap,.092],.021,.021,bronzeEdge);
          grid(6,4,(u,v)=>[a+(u-.525)*span*(1+.14*v)+.067*sin(v*PI),cap-v*h+.05*v*(1-2*u)**2,.17*(u-.5)+.104*sin(v*PI)*sin(u*PI)],j%2?verdigris:'#648373');
        }
        for(const k of sides)bar([a+.157*k,2.531,.216*k],tip,.011,.011,patina);
      }
      bar([.666,2.511,0],[1.141,2.787,0],.028,.032,patina);
      bar([1.139,2.785,0],[.471,3.693,0],.012,.012,patina);
      bar([-.884,2.569,0],[-.588,3.531,0],.012,.012,patina);
      break;
    }
    case 'fynbos-ct35':{
      // The five independently pivoted frames seen at rest. A high spine
      // and six fully open ribs leave the sky visible from under each fish.
      const shoal=[[-4.877,1.227,.479],[-2.764,-3.219,.664],[-.297,3.968,.927],
        [1.331,-1.342,.71],[4.907,1.169,.46]];
      const section=[[-1.668,3.066,0,0],[-1.349,3.082,.241,.209],[-.842,3.108,.362,.324],
        [-.229,3.116,.398,.368],[.318,3.126,.347,.301],[.875,3.105,.241,.194],
        [1.319,3.11,.131,.124],[1.654,3.159,.075,.061]];
      for(const [x,z,t] of shoal){
        frame(x,z,t);
        const g=grade(0,0);
        disk(0,0,g-.137,2.786-g,.154,shade,.092,10);
        disk(0,0,2.639,.449,.058,iron,.058,8);
        disk(0,0,g-.038,.094,.268,slate,.213,12);
        post(0,0,.158,3.062);
        grid(26,1,(u,v)=>{
          const r=.243+u*1.65+v*.119,a=u*2.712*PI;
          return [r*cos(a),grade(r*cos(a),r*sin(a))+.016,r*sin(a)];
        },'#758690');
        const rib=(i,j)=>{
          const [a,h,w,d]=section[i],p=j*PI/4;
          return [a-.034*cos(p),h+w*cos(p),d*sin(p)];
        };
        for(let i=1;i<8;i++){
          if(i!==7)for(let j=0;j<8;j++)bar(rib(i,j),rib(i,j+1),.029,.021,steel);
          for(let j=0;j<8;j+=2)bar(rib(i-1,j),rib(i,j),.033,.031,silver);
        }
        const fin=(a,b,c)=>{
          const m=mix(a,c,.439);
          bar(a,b,.04,.034,steel);
          bar(b,c,.038,.029,steel);
          bar(m,b,.022,.019,silver);
          face([a,b,mix(m,b,.47),mix(a,c,.104)],silver);
        };
        fin(rib(3,0),[.299,4.062,0],rib(4,0));
        fin(rib(7,0),[2.299,3.974,0],[1.941,3.133,0]);
        fin([1.941,3.133,0],[2.121,2.742,0],rib(7,4));
        for(let k of sides){
          const j=k===1?3:5;
          fin(rib(2,j),[.151,2.681,.967*k],rib(3,j));
          bar([-1.563,2.996,.071*k],rib(2,j),.032,.026,iron);
          facet([-1.348,3.147,k*.207],.061,.051,.042,graphite);
        }
      }
      break;
    }
    case 'fynbos-ct40':{
      frame(0,0,-.71);
      const glass='#709193',deep='#27474b';
      // Low pavement inlay. The glass units echo the relief across the
      // other arm, with the colours reversed. Neither arm blocks passage.
      around(24,(a,j)=>{
        const u=2.629*sin(a),v=2.629*cos(a),g=grade(u,v);
        disk(u,v,g-.058,.083,.086,steel,.083,10);
        disk(u,v,g+.024,.015,.069,j%6===0?foam:glass,.048,10);
        block(u+.009,g+.04,v-.012,.042,.004,.015,shine,-a);
      });
      for(let i=0;i<6;i++)for(let axis=0;axis<2;axis++){
        const p=(i-2.5)*.78,a=axis?p:0,b=axis?0:p,h=grade(a,b);
        const rim=axis?bronze:steel,body=axis?amber:glass,dark=axis?darkBronze:deep,line=axis?gold:foam;
        disk(a,b,h-.06,.081,.268,rim,.264,22);
        disk(a,b,h+.021,.008,.245,dark,.245,22);
        disk(a,b,h+.028,.006,.224,body,.222,22);
        // A pair of etched arcs breaks at a different angle on each disc.
        for(const k of sides)grid(13,1,(u,v)=>{
          const w=i*.71+(k+1)*1.571+u*2.42,r=.167+v*.019;
          return [a+r*sin(w),h+.036,b+r*cos(w)];
        },line);
        for(let j=0;j<4;j++){
          const theta=i*.68+j*.39;
          block(a+.092*sin(theta),h+.037,b+.092*cos(theta),.012,.006,.097,dark,theta);
        }
        disk(a,b,h+.037,.005,.046,line,.041,10);
      }
      break;
    }
    case 'fynbos-ct55':{
      frame(0,0,-1.281);
      const ashlar=['#c5a581','#c8b594','#ad9374','#d4bc96','#baa384'],bed='#887962',sand='#d4bea1',oak='#593d2f';
      const stone=(a,b,w,d,h,n)=>{
        slab(a,b,w-.03,d-.04,h,bed);
        const dy=h/n;
        for(let j=0;j<n;j++){
          const count=Math.ceil(w/1.09)+(w>1.03?j%2:0);
          for(let i=0;i<count;i++){
            const u=a+w*((i+.5)/count-.5),depth=d+random()*.021;
            block(u,(j+.5)*dy,b,w/count-.013,dy-.013,depth,ashlar[Math.floor(random()*5)]);
          }
        }
        block(a,h+.048,b,w+.098,.107,d+.081,sand);
      };
      stone(0,-.193,2.056,.763,2.504,9);
      block(0,1.491,.211,1.446,1.686,.107,sand);
      block(0,1.49,.264,1.278,1.527,.037,'#c6ae8d');
      for(let j=0;j<4;j++){
        const length=[1.106,.912,.736,.971][j];
        marks(.029,2.006-j*.347,.286,length,.226,j===0?2:3,darkBronze);
      }
      for(const k of sides){
        stone(.978*k,-.13,.321,.863,2.512,10);
        stone(2.304*k,-.257,2.17,.55,1.598,6);
        stone(3.607*k,-.104,.477,.782,1.818,7);
        block(2.044*k,1.101,.058,1.222,.837,.112,sand);
        marks(2.044*k,1.114,.116,1.017,.692,10,bronze);
        stone(1.421*k,.326,.216,.573,.367,2);
        stone(3.047*k,.326,.216,.573,.367,2);
        block(2.241*k,.486,.349,2.184,.144,.655,sand);
        contact(2.241*k,.349,2.184,.655,.563);
        block(.739*k,2.689,-.129,.282,.237,.919,oak);
      }
      block(0,2.775,-.069,2.611,.221,.474,oak);
      block(0,2.767,.173,.661,.163,.033,darkBronze);
      marks(0,2.771,.193,.549,.131,5,amber);
      // The veterans' small steel helmet shelters a light above the beam.
      disk(0,-.041,2.872,.041,.151,darkBronze,.152,14);
      disk(0,-.041,2.912,.154,.085,'#edd08c',.098,12);
      for(const k of sides)bar([.095*k,2.917,-.04],[.095*k,3.061,-.04],.014,.017,patina);
      disk(0,-.041,3.049,.038,.271,patina,.212,23);
      oval(0,3.083,-.041,.171,.101,.152,patina,0,0,16);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x373937,shininess:37});
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
